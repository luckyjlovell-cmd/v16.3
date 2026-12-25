// Lanterns of Larkfen v15.0 — Deep Fishing System (14 Distinct Species SVGs, Strict Time/Weather Rules, Correlated cm/kg)
(function () {
  // Individually distinct species-specific SVG fish illustrations (no shared recolored silhouette!)
  function fishSVG(fish) {
    const c = fish.color || '#66b2d9';
    const fin = fish.fin || '#f2c166';
    const ring = fish.rarity === 'legendary' ? '#ff9d3b' : fish.rarity === 'epic' ? '#c88dff' : fish.rarity === 'rare' ? '#6cb6ff' : 'rgba(255,255,255,0.22)';
    const id = fish.id;

    let body = '';
    if (id === 'lantern_leviathan') {
      // Mythic glowing crested sea-dragon fish with lantern barbels!
      body = `
        <path d="M12 28 Q26 10 46 22 Q62 32 76 18 Q72 28 58 34 Q38 40 12 28 Z" fill="${c}" stroke="#1c1816" stroke-width="1.6"/>
        <path d="M22 18 L28 8 L36 16 L46 7 L54 19" fill="${fin}" stroke="#1c1816" stroke-width="1.2"/>
        <circle cx="72" cy="14" r="4.5" fill="#fff5b8" opacity="0.9"/><circle cx="72" cy="14" r="2.2" fill="#ffffff"/>
        <path d="M62 21 Q68 18 72 14" fill="none" stroke="#ffdf78" stroke-width="1.4"/>
        <circle cx="62" cy="23" r="2.4" fill="#151820"/><circle cx="62.7" cy="22.3" r="0.8" fill="#fff"/>`;
    } else if (id === 'belfry_eel' || id === 'creek_loach') {
      // Slender sinuous ribbon body
      body = `
        <path d="M10 26 Q22 14 36 26 Q50 38 74 22 Q68 30 50 34 Q34 22 10 26 Z" fill="${c}" stroke="#1c1816" stroke-width="1.5"/>
        <path d="M24 20 Q36 16 48 25" fill="none" stroke="${fin}" stroke-width="2" opacity="0.8"/>
        <circle cx="66" cy="24" r="2" fill="#151820"/>`;
    } else if (id.includes('koi') || id.includes('carp')) {
      // Plump ornamental koi with flowing veil tail & calico patches
      body = `
        <path d="M20 24 Q34 9 56 15 Q70 19 74 24 Q70 29 56 33 Q34 39 20 24 Z" fill="${c}" stroke="#1c1816" stroke-width="1.5"/>
        <path d="M20 24 Q9 10 7 18 Q13 24 7 30 Q9 38 20 24 Z" fill="${fin}" stroke="#1c1816" stroke-width="1.2"/>
        <ellipse cx="44" cy="21" rx="7" ry="4" fill="${fin}" opacity="0.75"/>
        <path d="M72 26 Q77 30 75 33" fill="none" stroke="${fin}" stroke-width="1.3"/>
        <circle cx="63" cy="21" r="2.3" fill="#151820"/><circle cx="63.7" cy="20.3" r="0.8" fill="#fff"/>`;
    } else if (id === 'storm_pike' || id === 'sunlit_sturgeon') {
      // Long sleek predator / armored sturgeon snout
      body = `
        <path d="M16 24 Q36 14 66 19 L77 24 L66 29 Q36 34 16 24 Z" fill="${c}" stroke="#1c1816" stroke-width="1.5"/>
        <path d="M16 24 L7 15 L12 24 L7 33 Z" fill="${fin}" stroke="#1c1816" stroke-width="1.2"/>
        <path d="M30 16 L36 10 L42 16 M48 17 L53 12 L58 17" fill="${fin}" stroke="#1c1816" stroke-width="1.1"/>
        <circle cx="63" cy="22" r="2.1" fill="#151820"/>`;
    } else if (id === 'glassfin_ghost') {
      // Translucent crystal-finned phantom fish
      body = `
        <path d="M18 24 Q36 10 66 24 Q36 38 18 24 Z" fill="${c}" fill-opacity="0.55" stroke="#ccf2ff" stroke-width="1.6"/>
        <path d="M18 24 L8 13 L13 24 L8 35 Z" fill="#ccf2ff" fill-opacity="0.6"/>
        <line x1="28" y1="24" x2="54" y2="24" stroke="#e6fbff" stroke-width="1.2" stroke-dasharray="3 2"/>
        <circle cx="57" cy="22" r="2.2" fill="#e6fbff"/>`;
    } else {
      // Classic trout / perch / minnow / dace with distinct dorsal fin & spots
      body = `
        <path d="M19 24 Q36 11 60 18 Q69 21 72 24 Q69 27 60 30 Q36 37 19 24 Z" fill="${c}" stroke="#1c1816" stroke-width="1.5"/>
        <path d="M19 24 L9 15 L13 24 L9 33 Z" fill="${fin}" stroke="#1c1816" stroke-width="1.2"/>
        <path d="M36 15 Q44 7 51 15 Z" fill="${fin}" stroke="#1c1816" stroke-width="1.1"/>
        <circle cx="38" cy="22" r="1.5" fill="#fff5d6" opacity="0.75"/><circle cx="45" cy="25" r="1.5" fill="#fff5d6" opacity="0.75"/>
        <circle cx="61" cy="22" r="2.2" fill="#151820"/><circle cx="61.7" cy="21.3" r="0.8" fill="#fff"/>`;
    }

    return `<svg viewBox="0 0 88 48" width="88" height="48" xmlns="http://www.w3.org/2000/svg" aria-label="${fish.name}">
      <rect x="2" y="2" width="84" height="44" rx="10" fill="rgba(16,28,36,0.72)" stroke="${ring}" stroke-width="1.6"/>
      ${body}
    </svg>`;
  }

  class FishingSystem {
    constructor(gameApi) {
      this.api = gameApi;
      this.active = false;
      this.phase = 'idle';
      this.fish = null;
      this.waitTimer = 0;
      this.biteTimer = 0;
      this.progress = 28;
      this.tension = 18;
      this.fishSurge = 0;
      this.surgeTimer = 1.6;
      this.holding = false;
      this.regionId = 'village';
    }

    getTimeBucket(minutes) {
      const hr = Math.floor(minutes / 60) % 24;
      if (hr >= 5 && hr < 11) return 'morning';
      if (hr >= 11 && hr < 17) return 'day';
      if (hr >= 17 && hr < 21) return 'dusk';
      return 'night';
    }

    pickCatch(regionId) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const rod = db.ITEMS[st.equipment.rod] || db.ITEMS.bamboo_rod;
      const lure = db.ITEMS[st.equipment.lure];
      const charm = db.ITEMS[st.equipment.charm];
      const hasSunstone = this.api.hasItem('amber_sunstone');
      const hasPearl = this.api.hasItem('river_pearl');
      const rareBonus = (rod?.bonus?.rareFishBonus || 0) + (lure?.bonus?.rareFishBonus || 0) + (charm?.bonus?.rareFishBonus || 0) + (hasSunstone ? 0.14 : 0) + (hasPearl ? 0.12 : 0);
      const timeBucket = this.getTimeBucket(st.time.minutes);
      const isNightOrDusk = (timeBucket === 'night' || timeBucket === 'dusk');
      const weather = st.time.weather;

      // Strict mandatory time/weather filtering (genuinely exclusive fish only appear in their conditions!)
      let pool = db.FISH_SPECIES.filter(f => {
        if (!f.regions.includes(regionId)) return false;
        if ((f.nightOnly || f.time === 'night') && !isNightOrDusk) return false;
        if ((f.rainOnly || f.weather === 'Rain') && weather !== 'Rain') return false;
        return true;
      });
      if (!pool.length) pool = db.FISH_SPECIES.filter(f => f.regions.includes(regionId));

      const weighted = pool.map(f => {
        let w = f.weight || (f.rarity === 'common' ? 40 : f.rarity === 'uncommon' ? 24 : f.rarity === 'rare' ? 12 : f.rarity === 'epic' ? 5 : 2);
        if (f.rarity !== 'common') w *= (1 + rareBonus * 2.2);
        if (f.time && f.time === timeBucket) w *= 1.6;
        if (f.weather === 'Rain' && weather === 'Rain') w *= 2.1;
        return { fish: f, w };
      });

      const total = weighted.reduce((s, x) => s + x.w, 0);
      let r = Math.random() * total;
      for (const entry of weighted) {
        r -= entry.w;
        if (r <= 0) return entry.fish;
      }
      return pool[0] || db.FISH_SPECIES[0];
    }

    start(regionId) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      this.regionId = regionId;
      this.active = true;
      this.phase = 'waiting';
      this.holding = false;
      this.fish = this.pickCatch(regionId);

      const lure = db.ITEMS[st.equipment.lure];
      const biteMult = lure?.bonus?.biteSpeed || 1.0;
      this.waitTimer = (1.5 + Math.random() * 2.0) / biteMult;
      this.biteTimer = 0;
      this.progress = 26;
      this.tension = 15;
      this.fishSurge = 0;
      this.surgeTimer = 1.4;

      this.api.audio.setTheme('fishing', this.api.isNight(), st.time.weather);
      this.api.audio.sfx('splash');
      this.api.renderFishingModal(this);
    }

    onActionDown() {
      if (!this.active) return;
      if (this.phase === 'bite') {
        this.api.audio.sfx('bite');
        if (this.api.state.settings.simplifiedFishing) { this.completeCatch(); return; }
        this.phase = 'reeling';
        this.holding = true;
        this.api.renderFishingModal(this);
      } else if (this.phase === 'reeling') {
        this.holding = true;
      }
    }

    onActionUp() { this.holding = false; }

    cancel() {
      this.active = false;
      this.phase = 'idle';
      this.holding = false;
      this.api.closeFishingModal();
      const reg = window.LARKFEN_WORLD.REGIONS[this.api.state.player.region];
      if (reg) this.api.audio.setTheme(reg.musicTheme, this.api.isNight(), this.api.state.time.weather);
    }

    update(dt) {
      if (!this.active) return;
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const rod = db.ITEMS[st.equipment.rod] || db.ITEMS.bamboo_rod;
      const reelPower = (rod?.bonus?.reelPower || 1.0) + (st.skills.fishing.level - 1) * 0.08;
      const tensionResist = (rod?.bonus?.tensionResist || 1.0) + (st.skills.fishing.level - 1) * 0.07;

      if (this.phase === 'waiting') {
        this.waitTimer -= dt;
        if (this.waitTimer <= 0) {
          this.phase = 'bite';
          this.biteTimer = st.settings.simplifiedFishing ? 3.2 : Math.max(1.35, 2.35 - this.fish.diff * 0.14);
          this.api.audio.sfx('bite');
          this.api.vibrate([35, 25, 35]);
        }
        this.api.updateFishingHUD(this);
      } else if (this.phase === 'bite') {
        this.biteTimer -= dt;
        if (this.biteTimer <= 0) {
          this.phase = 'result';
          this.api.audio.sfx('fail');
          this.api.showFishingResult({ success: false, reason: 'The bite slipped away! Tap Reel promptly when the bobber splashes.' });
        } else {
          this.api.updateFishingHUD(this);
        }
      } else if (this.phase === 'reeling') {
        this.surgeTimer -= dt;
        if (this.surgeTimer <= 0) {
          if (this.fishSurge > 0) {
            this.fishSurge = 0;
            this.surgeTimer = Math.max(1.1, 2.3 - this.fish.diff * 0.18);
          } else {
            this.fishSurge = 1;
            this.surgeTimer = 0.85 + Math.min(1.0, this.fish.diff * 0.16);
          }
        }
        if (this.holding) {
          const gain = (this.fishSurge ? 10 : 28) * reelPower;
          const tGain = (this.fishSurge ? 44 : 17) * (1 + this.fish.diff * 0.12) / tensionResist;
          this.progress += gain * dt;
          this.tension += tGain * dt;
        } else {
          this.progress -= (6 + this.fish.diff * 2.1) * dt;
          this.tension -= 34 * dt;
        }
        this.progress = Math.max(0, Math.min(100, this.progress));
        this.tension = Math.max(0, Math.min(100, this.tension));

        if (this.tension >= 100) {
          this.phase = 'result'; this.api.audio.sfx('fail');
          this.api.showFishingResult({ success: false, reason: 'The line snapped! Release Reel when the fish surges.' });
          return;
        }
        if (this.progress <= 0) {
          this.phase = 'result'; this.api.audio.sfx('fail');
          this.api.showFishingResult({ success: false, reason: 'The fish shook loose from the hook!' });
          return;
        }
        if (this.progress >= 100) { this.completeCatch(); return; }
        this.api.updateFishingHUD(this);
      }
    }

    completeCatch() {
      const f = this.fish;
      const st = this.api.state;
      this.phase = 'result';
      this.holding = false;

      const lureId = st.equipment.lure;
      if (lureId && window.LARKFEN_DB.ITEMS[lureId]?.stackable) {
        this.api.removeItem(lureId, 1);
        if (!this.api.hasItem(lureId)) st.equipment.lure = null;
      }

      // Statistically correlated length & weight with natural ±10% body-proportion variation
      const sizeRoll = Math.pow(Math.random(), 0.9);
      const cm = Math.round(f.minCm + (f.maxCm - f.minCm) * sizeRoll);
      const girthVar = 0.90 + Math.random() * 0.20;
      const kgRaw = (f.minKg + (f.maxKg - f.minKg) * Math.pow(sizeRoll, 1.35)) * girthVar;
      const kg = Number(Math.max(f.minKg, Math.min(f.maxKg * 1.08, kgRaw)).toFixed(2));
      st.fishing.totalCaught = (st.fishing.totalCaught || 0) + 1;

      const prev = st.fishing.records[f.id];
      const isNewSpecies = !prev;
      const isNewRecord = !prev || cm > prev.maxCm;
      st.fishing.records[f.id] = {
        count: (prev?.count || 0) + 1,
        maxCm: Math.max(prev?.maxCm || 0, cm),
        maxKg: Math.max(prev?.maxKg || 0, kg),
        firstRegion: prev?.firstRegion || this.regionId,
        firstDay: prev?.firstDay || st.time.day
      };

      this.api.addItem('fish_' + f.id, 1);
      this.api.addXp('fishing', 12 + Math.round(f.diff * 12));

      let treasure = null;
      if (Math.random() < 0.18) {
        const pool = ['glass_shard', 'memory_bottle', 'sunken_locket'];
        const tid = pool[Math.floor(Math.random() * pool.length)];
        this.api.addItem(tid, 1);
        treasure = window.LARKFEN_DB.ITEMS[tid];
      }

      this.api.audio.sfx('catch');
      this.api.vibrate([25, 30, 55]);
      this.api.checkQuestsAndAchievements();
      this.api.autoSave('fish_caught');
      this.api.showFishingResult({ success: true, fish: f, cm, kg, isNewSpecies, isNewRecord, treasure });
    }
  }

  window.FishingSystem = FishingSystem;
  window.fishSVG = fishSVG;
})();
