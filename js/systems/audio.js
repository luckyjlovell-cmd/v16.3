// Lanterns of Larkfen v16.0 — Expanded 48-Note Regional Soundtrack, Title/Memory/Revelation Themes, Terrain Footsteps & Ambience
(function () {
  const THEMES = {
    title: {
      root: 261.63,
      notes: [
        0,4,7,12,11,7,9,7, 4,7,12,14,12,11,9,7,
        5,9,12,16,14,12,9,7, 2,5,9,12,11,9,7,4,
        0,4,7,11,12,14,16,14, 12,9,7,4,2,4,7,0
      ],
      bass: [0,0,5,5, 7,7,4,4, 5,5,2,2, 7,7,0,0, 9,9,5,5, 7,7,0,0]
    },
    village: {
      root: 261.63,
      notes: [
        0,4,7,11,12,7,4,2, 0,4,9,12,11,7,4,2,
        5,9,12,14,12,9,7,4, 2,5,7,11,9,7,4,0,
        4,7,12,14,12,9,7,4, 5,7,9,11,9,7,4,0
      ],
      bass: [0,0,5,5, 7,7,4,4, 5,5,2,2, 7,7,0,0, 4,4,5,5, 7,7,0,0]
    },
    orchard: {
      root: 293.66,
      notes: [
        0,4,7,9,12,9,7,4, 2,5,9,12,11,9,7,4,
        4,7,11,14,12,11,9,7, 2,5,7,9,7,4,2,0,
        0,7,9,12,14,12,9,7, 5,9,11,9,7,4,2,0
      ],
      bass: [0,0,4,4, 5,5,7,7, 4,4,2,2, 5,7,0,0, 0,0,5,5, 7,5,0,0]
    },
    woods: {
      root: 220.00,
      notes: [
        0,3,7,10,12,10,7,3, 5,7,10,14,12,10,7,5,
        3,7,10,15,14,10,7,3, 2,5,7,10,7,3,2,0,
        0,7,10,12,15,12,10,7, 5,7,10,7,5,3,2,0
      ],
      bass: [0,0,3,3, 5,5,0,0, 3,3,7,7, 5,3,0,0, 0,0,5,5, 3,2,0,0]
    },
    belfry: {
      root: 246.94,
      notes: [
        0,7,12,11,7,4,7,14, 12,9,7,4,2,7,4,0,
        5,12,14,12,9,7,5,4, 2,7,11,9,7,4,2,0,
        7,12,16,14,12,9,7,4, 5,9,12,11,9,7,4,0
      ],
      bass: [0,0,5,5, 7,7,2,2, 5,5,4,4, 2,7,0,0, 7,7,5,5, 2,7,0,0]
    },
    ruins: {
      root: 196.00,
      notes: [
        0,3,7,14,12,10,7,3, 0,7,10,15,14,10,7,0,
        3,7,12,14,10,7,3,0, 2,7,10,12,7,3,2,0,
        0,5,7,12,15,14,10,7, 3,7,10,7,5,3,2,0
      ],
      bass: [0,0,3,3, 7,7,0,0, 3,3,5,5, 7,3,0,0, 0,0,5,5, 7,3,0,0]
    },
    fishing: {
      root: 261.63,
      notes: [
        0,7,9,12,9,7,4,7, 2,7,11,14,11,7,4,0,
        4,9,12,14,12,9,7,4, 2,5,9,7,5,4,2,0,
        0,4,9,12,11,9,7,4, 2,7,9,7,4,2,4,0
      ],
      bass: [0,0,5,5, 2,2,7,7, 4,4,5,5, 2,7,0,0, 0,0,4,4, 5,7,0,0]
    },
    memory: {
      root: 329.63,
      notes: [
        0,7,11,12,16,12,11,7, 4,7,12,14,16,14,12,7,
        2,7,9,12,14,12,9,7, 0,4,7,11,12,7,4,0,
        5,9,12,16,14,12,9,7, 4,7,11,12,9,7,4,0
      ],
      bass: [0,0,4,4, 2,2,0,0, 5,5,4,4, 2,7,0,0, 0,0,5,5, 7,4,0,0]
    },
    revelation: {
      root: 293.66,
      notes: [
        0,4,7,12,14,16,14,12, 9,12,16,19,16,14,12,9,
        5,9,12,16,14,12,9,7, 4,7,12,14,16,14,12,7,
        0,7,12,16,19,16,14,12, 9,12,14,16,14,12,7,12
      ],
      bass: [0,0,9,9, 5,5,7,7, 0,0,5,5, 7,7,0,0, 0,0,5,5, 7,7,0,0]
    }
  };

  class AudioSystem {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.theme = 'village';
      this.isNight = false;
      this.weather = 'Clear';
      this.step = 0;
      this.timer = null;
      this.ambTimer = null;
      this.vols = { music: 0.45, sfx: 0.65, ambience: 0.50 };
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.enabled = true;
      this._startLoops();
    }

    setVolumes({ musicVol, sfxVol, ambienceVol }) {
      if (typeof musicVol === 'number') this.vols.music = musicVol;
      if (typeof sfxVol === 'number') this.vols.sfx = sfxVol;
      if (typeof ambienceVol === 'number') this.vols.ambience = ambienceVol;
    }

    setTheme(themeName, isNight = false, weather = 'Clear') {
      const next = THEMES[themeName] ? themeName : 'village';
      if (this.theme !== next) {
        this.theme = next;
        this.step = 0;
      }
      this.isNight = isNight;
      this.weather = weather;
    }

    toggle() {
      if (!this.ctx) { this.init(); return true; }
      this.enabled = !this.enabled;
      return this.enabled;
    }

    _startLoops() {
      if (this.timer) clearInterval(this.timer);
      if (this.ambTimer) clearInterval(this.ambTimer);
      this.timer = setInterval(() => this._tickMusic(), 360);
      this.ambTimer = setInterval(() => this._tickAmbience(), 2100);
    }

    _freq(root, semi) { return root * Math.pow(2, semi / 12); }

    _playTone(freq, dur, vol, type = 'triangle', attack = 0.025) {
      if (!this.ctx || !this.enabled || vol <= 0.002) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.04);
      } catch {}
    }

    _playNoise(dur, vol, cutoff = 1200) {
      if (!this.ctx || !this.enabled || vol <= 0.002) return;
      try {
        const sr = this.ctx.sampleRate;
        const buf = this.ctx.createBuffer(1, Math.floor(sr * dur), sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource(); src.buffer = buf;
        const flt = this.ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = cutoff;
        const g = this.ctx.createGain(); g.gain.value = vol;
        src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
        src.start();
      } catch {}
    }

    _tickMusic() {
      if (!this.ctx || !this.enabled || this.vols.music <= 0.01) return;
      const th = THEMES[this.theme] || THEMES.village;
      const idx = this.step++;
      const softCue = this.theme === 'memory' || this.theme === 'revelation';
      if (this.isNight && !softCue && idx % 2 === 1) return;
      const semi = th.notes[idx % th.notes.length];
      const f = this._freq(th.root, semi) * (this.isNight && !softCue ? 0.5 : 1);
      const wave = (this.isNight || this.theme === 'memory') ? 'sine' : 'triangle';
      this._playTone(f, 0.84, 0.064 * this.vols.music, wave, 0.035);
      if (idx % 2 === 0) {
        const bSemi = th.bass[(idx >> 1) % th.bass.length];
        this._playTone(this._freq(th.root * 0.5, bSemi), 1.32, 0.046 * this.vols.music, 'sine', 0.06);
      }
    }

    _tickAmbience() {
      if (!this.ctx || !this.enabled || this.vols.ambience <= 0.01) return;
      const v = this.vols.ambience;
      if (this.weather === 'Rain') {
        this._playNoise(0.95, 0.028 * v, 920);
      } else if (this.theme === 'belfry' && Math.random() < 0.25) {
        this._playTone(587.33, 1.4, 0.022 * v, 'sine', 0.02);
      } else if (this.isNight) {
        const base = 3650 + Math.random() * 350;
        this._playTone(base, 0.055, 0.011 * v, 'sine', 0.005);
        setTimeout(() => this._playTone(base + 110, 0.055, 0.009 * v, 'sine', 0.005), 85);
      } else if (Math.random() < 0.42) {
        const base = 1380 + Math.random() * 480;
        this._playTone(base, 0.085, 0.014 * v, 'sine', 0.01);
        setTimeout(() => this._playTone(base * 1.16, 0.1, 0.012 * v, 'sine', 0.01), 110);
      }
    }

    footstep(surface = 'grass') {
      if (!this.ctx || !this.enabled || this.vols.sfx <= 0.01) return;
      const v = this.vols.sfx;
      if (surface === 'wood' || surface === 'interior') {
        this._playTone(135 + Math.random() * 25, 0.055, 0.045 * v, 'triangle', 0.003);
      } else if (surface === 'stone') {
        this._playNoise(0.032, 0.032 * v, 1900);
        this._playTone(280 + Math.random() * 40, 0.03, 0.022 * v, 'triangle', 0.002);
      } else if (surface === 'dirt') {
        this._playNoise(0.045, 0.028 * v, 720);
      } else if (surface === 'shallow_water') {
        this._playNoise(0.08, 0.04 * v, 1400);
      } else {
        this._playNoise(0.04, 0.02 * v, 480);
      }
    }

    sfx(type) {
      if (!this.ctx || !this.enabled || this.vols.sfx <= 0.01) return;
      const v = this.vols.sfx;
      if (type === 'click') this._playTone(620, 0.065, 0.075 * v, 'triangle', 0.004);
      else if (type === 'gate') this._playTone(210, 0.12, 0.08 * v, 'triangle', 0.006);
      else if (type === 'echo') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this._playTone(f, 0.48, 0.11 * v, 'sine', 0.01), i * 85));
      else if (type === 'puzzle') [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => setTimeout(() => this._playTone(f, 0.42, 0.10 * v, 'triangle', 0.01), i * 75));
      else if (type === 'lantern') [329.63, 440, 554.37, 659.25].forEach((f, i) => setTimeout(() => this._playTone(f, 0.52, 0.10 * v, 'sine', 0.015), i * 95));
      else if (type === 'chest') [440, 554.37, 659.25, 880].forEach((f, i) => setTimeout(() => this._playTone(f, 0.38, 0.11 * v, 'triangle', 0.01), i * 75));
      else if (type === 'splash') { this._playNoise(0.22, 0.12 * v, 1400); this._playTone(260, 0.14, 0.08 * v, 'sine', 0.005); }
      else if (type === 'bite') { this._playTone(740, 0.12, 0.14 * v, 'triangle', 0.004); setTimeout(() => this._playTone(980, 0.18, 0.14 * v, 'triangle', 0.004), 95); }
      else if (type === 'catch') [587.33, 739.99, 880, 1174.66].forEach((f, i) => setTimeout(() => this._playTone(f, 0.35, 0.12 * v, 'triangle', 0.01), i * 70));
      else if (type === 'fail') { this._playTone(240, 0.24, 0.09 * v, 'sawtooth', 0.01); setTimeout(() => this._playTone(185, 0.3, 0.09 * v, 'sawtooth', 0.01), 140); }
    }
  }

  window.AudioSystem = AudioSystem;
})();
