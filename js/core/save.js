// Lanterns of Larkfen v16.0 — Persistent Save System (Slots, Backups, Recovery, Export/Import, v13–v15.2 Migration)
(function () {
  const SCHEMA_VERSION = 16;
  const PREFIX = 'larkfen_v14_';
  const META_KEY = PREFIX + 'meta';
  const SLOTS = ['slot_1', 'slot_2', 'slot_3'];

  function checksum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function createDefaultState(slotName = 'New Adventure', playerName = 'Rowan') {
    return {
      schemaVersion: SCHEMA_VERSION,
      slotName,
      savedAt: Date.now(),
      playTimeSec: 0,
      player: {
        name: playerName,
        cloakTint: 'default', // default, forest, indigo, amber
        hatStyle: 'wayfinder',
        region: 'village',
        x: 672, y: 466,
        facing: 'down',
      },
      coins: 25,
      inventory: [
        { id: 'inherited_lantern', qty: 1 },
        { id: 'damaged_letter', qty: 1 },
        { id: 'bamboo_rod', qty: 1 },
        { id: 'traveler_boots', qty: 1 },
        { id: 'worm_bait', qty: 4 },
        { id: 'herb_seeds', qty: 2 },
      ],
      equipment: {
        rod: 'bamboo_rod',
        lure: 'worm_bait',
        boots: 'traveler_boots',
        charm: null,
      },
      echoes: [],         // Collected Echo IDs (max 8)
      chests: [],         // Opened Chest IDs (never duplicate rewards!)
      foragePicked: [],   // Respawns each morning
      discoveredRegions: ['village'],
      restoredLanterns: ['village'],
      unlockedRecipes: ['grilled_trout', 'honey_cake', 'herbal_remedy', 'firefly_lure', 'lantern_charm'],
      worldFlags: {
        wellAwakened: false,
        ruinChamberOpen: false,
        lighthouseStudyOpen: false,
        villageMemoryUnlocked: false,
        catAdopted: false,
        catFollowing: false,
        vesperOutcome: null, // 'diplomatic' | 'compromise' | 'deceptive' | 'duel_won' | 'pragmatic'
        storyEnding: null,
        // v16.0 Chapter One story & persistent world restoration flags
        crossingLanternLit: false,
        hearthSconcesLit: false,
        ciderPressFixed: false,
        ruinInscriptionSolved: false,
        ruinVaultOpen: false,
        hiddenKeyTrailSolved: false,
        vesperMetEarly: false,
        vesperNotesFound: false,
        eliasCompassFound: false,
        chapterOneComplete: false,
      },
      story: {
        act: 1,
        introSeen: false,
        beats: {},
        decisions: {
          orchardLedger: null,     // 'family' | 'charter' | 'secret'
          vaultInscription: null,  // 'public' | 'guarded' | 'vesper'
          vesperBargain: null,     // 'diplomatic' | 'compromise' | 'deceptive' | 'duel_won'
        },
        puzzles: {
          hearthstone_lanterns: false,
          ruin_inscription: false,
          ruin_prism: false,
          hidden_key_trail: false,
        },
        discoveries: [], // Unlocked historical letter IDs (max 5)
        echoNotes: {},   // echoId -> player's chosen reflection
        seenTutorials: [],
      },
      quests: {
        active: ['act1_arrival', 'main_echoes'],
        completed: [],
        tracked: 'act1_arrival',
        progress: {},
        stages: {},
      },
      npcs: {
        mira:     { hearts: 1, talked: 0, memories: [], giftedToday: false },
        pip:      { hearts: 0, talked: 0, memories: [], giftedToday: false },
        bram:     { hearts: 0, talked: 0, memories: [], giftedToday: false },
        tessa:    { hearts: 0, talked: 0, memories: [], giftedToday: false },
        finnegan: { hearts: 0, talked: 0, memories: [], giftedToday: false },
        vesper:   { hearts: 0, talked: 0, memories: [], giftedToday: false },
      },
      personality: {
        compassion: 1, courage: 1, honesty: 1, wit: 1, generosity: 1, pragmatism: 1, diplomacy: 1
      },
      skills: {
        exploration: { xp: 0, level: 1 },
        fishing:     { xp: 0, level: 1 },
        gathering:   { xp: 0, level: 1 },
        crafting:    { xp: 0, level: 1 },
        diplomacy:   { xp: 0, level: 1 },
      },
      fishing: {
        totalCaught: 0,
        records: {}, // fishId -> { count, maxCm, maxKg, firstRegion, firstDay, weather }
        trophyFish: null,
      },
      home: {
        level: 1,
        garden: [
          { id: 0, crop: null, plantedDay: 0, ready: false },
          { id: 1, crop: null, plantedDay: 0, ready: false },
          { id: 2, crop: null, plantedDay: 0, ready: false },
        ],
        displayedKeepsakes: [],
      },
      time: {
        day: 1,
        seasonIdx: 0, // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
        minutes: 9 * 60, // 09:00 AM
        weather: 'Clear', // Clear, Mist, Rain
      },
      achievements: [],
      dialogueHistory: [],
      settings: {
        musicVol: 0.45,
        sfxVol: 0.65,
        ambienceVol: 0.50,
        joySize: 1.0,
        joySensitivity: 1.0,
        joyOpacity: 0.82,
        floatingJoy: false,
        leftHanded: false,
        haptics: true,
        cameraZoom: 1.35,
        textSize: 'normal', // small, normal, large
        dialogueSpeed: 'normal', // normal, fast, instant
        reducedMotion: false,
        simplifiedFishing: false,
        showTreasureMarkers: true,
        tutorialsEnabled: true,
        questGuidance: true,
        minimapCollapsed: false,
        objectiveCollapsed: false,
        joyDeadzone: 0.14,
        toggleSprint: false,
        tapToWalk: true,
        cameraLookahead: true,
        devCollisionOverlay: false,
        keybinds: { up: 'w', down: 's', left: 'a', right: 'd', interact: 'e', sprint: 'shift', menu: 'escape' },
      },
    };
  }

  function ensureStartingHeirlooms(inventory) {
    const inv = Array.isArray(inventory) ? inventory.slice() : [];
    if (!inv.some(i => i.id === 'inherited_lantern')) inv.unshift({ id: 'inherited_lantern', qty: 1 });
    if (!inv.some(i => i.id === 'damaged_letter')) inv.splice(1, 0, { id: 'damaged_letter', qty: 1 });
    return inv;
  }

  function migrateState(raw) {
    const base = createDefaultState(raw?.slotName || 'Recovered Save', raw?.player?.name || 'Rowan');
    if (!raw || typeof raw !== 'object') return base;
    // Handle v13 flat saves gracefully if imported
    if (!raw.schemaVersion || raw.schemaVersion < 14) {
      base.coins = typeof raw.coins === 'number' ? raw.coins : base.coins;
      if (Array.isArray(raw.echoes)) base.echoes = [...new Set(raw.echoes)];
      if (Array.isArray(raw.chests)) base.chests = [...new Set(raw.chests)];
      if (raw.region) base.player.region = raw.region;
      if (typeof raw.x === 'number') base.player.x = raw.x;
      if (typeof raw.y === 'number') base.player.y = raw.y;
      if (raw.litWell) {
        base.worldFlags.wellAwakened = true;
        base.worldFlags.crossingLanternLit = true;
        base.worldFlags.chapterOneComplete = true;
        base.story.introSeen = true;
        base.story.act = 5;
      }
      return base;
    }
    // Deep-merge v14 / v15 / v15.2 / v16 save safely without losing inventory, fishing records, or progress
    const merged = {
      ...base, ...raw,
      inventory:   ensureStartingHeirlooms(raw.inventory || base.inventory),
      player:      { ...base.player, ...(raw.player || {}) },
      equipment:   { ...base.equipment, ...(raw.equipment || {}) },
      worldFlags:  { ...base.worldFlags, ...(raw.worldFlags || {}) },
      story: {
        ...base.story,
        ...(raw.story || {}),
        beats: { ...base.story.beats, ...((raw.story && raw.story.beats) || {}) },
        decisions: { ...base.story.decisions, ...((raw.story && raw.story.decisions) || {}) },
        puzzles: { ...base.story.puzzles, ...((raw.story && raw.story.puzzles) || {}) },
        discoveries: Array.isArray(raw.story?.discoveries) ? [...new Set(raw.story.discoveries)] : [],
        echoNotes: { ...base.story.echoNotes, ...((raw.story && raw.story.echoNotes) || {}) },
        seenTutorials: Array.isArray(raw.story?.seenTutorials) ? [...new Set(raw.story.seenTutorials)] : [],
      },
      quests: {
        ...base.quests,
        ...(raw.quests || {}),
        active: Array.isArray(raw.quests?.active) ? [...new Set(raw.quests.active)] : base.quests.active.slice(),
        completed: Array.isArray(raw.quests?.completed) ? [...new Set(raw.quests.completed)] : [],
        progress: { ...((raw.quests && raw.quests.progress) || {}) },
        stages: { ...((raw.quests && raw.quests.stages) || {}) },
      },
      personality: { ...base.personality, ...(raw.personality || {}) },
      skills:      { ...base.skills, ...(raw.skills || {}) },
      fishing:     { ...base.fishing, ...(raw.fishing || {}), records: { ...((raw.fishing && raw.fishing.records) || {}) } },
      home:        { ...base.home, ...(raw.home || {}) },
      time:        { ...base.time, ...(raw.time || {}) },
      settings:    { ...base.settings, ...(raw.settings || {}) },
      npcs:        { ...base.npcs },
    };
    for (const k of Object.keys(base.npcs)) {
      merged.npcs[k] = { ...base.npcs[k], ...((raw.npcs && raw.npcs[k]) || {}) };
    }
    // Reconcile v14/v15.2 saves migrating into v16.0
    if (raw.schemaVersion < 16) {
      merged.story.introSeen = true; // Do not force opening cutscene on an in-progress migrated save
      if (merged.worldFlags.vesperOutcome && !merged.story.decisions.vesperBargain) {
        merged.story.decisions.vesperBargain = merged.worldFlags.vesperOutcome === 'pragmatic' ? 'compromise' : merged.worldFlags.vesperOutcome;
      }
      if (merged.worldFlags.wellAwakened) {
        merged.worldFlags.crossingLanternLit = true;
        merged.worldFlags.chapterOneComplete = true;
        merged.story.act = 5;
        if (!merged.quests.completed.includes('act1_arrival')) merged.quests.completed.push('act1_arrival');
        merged.quests.active = merged.quests.active.filter(q => q !== 'act1_arrival');
      } else if (!merged.quests.active.includes('act1_arrival') && !merged.quests.completed.includes('act1_arrival')) {
        merged.quests.active.unshift('act1_arrival');
        if (!merged.quests.tracked) merged.quests.tracked = 'act1_arrival';
      }
    }
    if (window.LARKFEN_STORY && typeof window.LARKFEN_STORY.computeCurrentAct === 'function') {
      merged.story.act = window.LARKFEN_STORY.computeCurrentAct(merged);
    }
    merged.schemaVersion = SCHEMA_VERSION;
    return merged;
  }

  function safeStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function safeStorageSet(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
  function safeStorageDel(k) { try { localStorage.removeItem(k); } catch {} }

  function packPayload(state) {
    const dataStr = JSON.stringify(state);
    return JSON.stringify({ v: SCHEMA_VERSION, cs: checksum(dataStr), data: dataStr });
  }

  function unpackPayload(rawStr) {
    if (!rawStr) return null;
    try {
      const env = JSON.parse(rawStr);
      if (env && typeof env.data === 'string' && env.cs) {
        if (checksum(env.data) !== env.cs) return { corrupted: true };
        return { ok: true, state: migrateState(JSON.parse(env.data)) };
      }
      // Support raw un-enveloped JSON imports
      if (env && typeof env === 'object') return { ok: true, state: migrateState(env) };
    } catch {}
    return { corrupted: true };
  }

  const SaveManager = {
    SCHEMA_VERSION,
    SLOTS,
    createDefaultState,
    migrateState,
    getMeta() {
      const raw = safeStorageGet(META_KEY);
      try { return raw ? JSON.parse(raw) : { lastSlot: null }; } catch { return { lastSlot: null }; }
    },
    setMeta(meta) { safeStorageSet(META_KEY, JSON.stringify(meta)); },

    save(slotId, state, { isBackup = false } = {}) {
      if (!SLOTS.includes(slotId)) slotId = 'slot_1';
      state.savedAt = Date.now();
      state.schemaVersion = SCHEMA_VERSION;
      const key = PREFIX + slotId;
      // Rotate previous valid save into automatic backup before overwriting
      if (!isBackup) {
        const prev = safeStorageGet(key);
        if (prev && unpackPayload(prev)?.ok) safeStorageSet(key + '_backup', prev);
      }
      const ok = safeStorageSet(key, packPayload(state));
      if (ok) {
        const meta = this.getMeta();
        meta.lastSlot = slotId;
        this.setMeta(meta);
        window.GameEvents?.emit('save:written', { slotId, savedAt: state.savedAt });
      }
      return ok;
    },

    load(slotId) {
      const key = PREFIX + slotId;
      const primary = unpackPayload(safeStorageGet(key));
      if (primary?.ok) return { ok: true, state: primary.state, recovered: false };
      // Corrupted-save recovery from automatic backup!
      if (primary?.corrupted) {
        const bak = unpackPayload(safeStorageGet(key + '_backup'));
        if (bak?.ok) {
          safeStorageSet(key, packPayload(bak.state));
          return { ok: true, state: bak.state, recovered: true, note: 'Primary save was corrupted; automatically restored from backup!' };
        }
        return { ok: false, corrupted: true, note: 'Save file was corrupted and no valid backup existed.' };
      }
      return { ok: false, empty: true };
    },

    listSlots() {
      return SLOTS.map(id => {
        const res = this.load(id);
        if (!res.ok) return { id, empty: !res.corrupted, corrupted: !!res.corrupted };
        const s = res.state;
        return {
          id, empty: false, recovered: res.recovered,
          slotName: s.slotName || id,
          playerName: s.player.name,
          region: s.player.region,
          day: s.time.day,
          act: s.story?.act || 1,
          echoes: s.echoes.length,
          chests: s.chests.length,
          coins: s.coins,
          savedAt: s.savedAt,
          playTimeSec: s.playTimeSec || 0,
        };
      });
    },

    deleteSlot(slotId) {
      safeStorageDel(PREFIX + slotId);
      safeStorageDel(PREFIX + slotId + '_backup');
    },

    exportSlot(slotId) {
      const res = this.load(slotId);
      if (!res.ok) return null;
      return JSON.stringify(res.state, null, 2);
    },

    importIntoSlot(slotId, jsonStr) {
      const parsed = unpackPayload(jsonStr);
      if (!parsed || !parsed.ok) return { ok: false, error: 'Invalid or corrupted save file.' };
      this.save(slotId, parsed.state);
      return { ok: true, state: parsed.state };
    },

    hasAnySave() {
      return this.listSlots().some(s => !s.empty && !s.corrupted);
    },

    getMostRecentSlot() {
      const meta = this.getMeta();
      if (meta.lastSlot && this.load(meta.lastSlot).ok) return meta.lastSlot;
      const valid = this.listSlots().filter(s => !s.empty && !s.corrupted).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      return valid[0]?.id || null;
    }
  };

  window.SaveManager = SaveManager;
})();
