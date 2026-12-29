// Procedural Web Audio SFX + Synthwave/Cyberpunk Music Sequencer

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicEnabled = true;
    this.lastShotTime = 0;
    this.lastHitTime = 0;

    // Sequencer state
    this.musicTimer = null;
    this.step = 0;
    this.bossIntensity = false;
    this.sectorTheme = 'standard'; // standard | overclocked | nightmare
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) this.stopMusic();
    else this.startMusic();
    return this.musicEnabled;
  }

  setBossIntensity(active) {
    this.bossIntensity = active;
  }

  setSectorTheme(theme) {
    this.sectorTheme = theme || 'standard';
    if (this.musicTimer) {
      this.stopMusic();
      this.startMusic();
    }
  }

  startMusic() {
    this.init();
    if (!this.musicEnabled || this.musicTimer) return;
    const stepMs = this.sectorTheme === 'overclocked' ? 115 : this.sectorTheme === 'nightmare' ? 136 : 125;
    this.musicTimer = setInterval(() => this._musicTick(), stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _canPlay() {
    if (this.muted) return false;
    if (!this.ctx) this.init();
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  _musicTick() {
    if (!this.musicEnabled || this.muted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const s = this.step % 32;
    this.step += 1;

    const bar = Math.floor(s / 8);
    // Distinct musical progressions & timbres per Sector!
    const isFoundry = this.sectorTheme === 'overclocked';
    const isVoid = this.sectorTheme === 'nightmare';

    const roots = isFoundry
      ? [55.0, 55.0, 61.74, 49.0]      // A1 / B1 / G1 heavy industrial
      : isVoid
      ? [65.41, 61.74, 58.27, 55.0]    // C2 / B1 / Bb1 / A1 eerie dark-wave
      : [73.42, 73.42, 87.31, 65.41];  // D2 / F2 / C2 classic synthwave

    const root = roots[bar];
    const octave = isFoundry ? (s % 4 === 2 ? 2 : 1) : s % 2 === 1 ? 2 : 1;
    const bassFreq = root * octave;

    const bassOsc = this.ctx.createOscillator();
    const bassFilter = this.ctx.createBiquadFilter();
    const bassGain = this.ctx.createGain();
    bassOsc.type = isFoundry ? 'square' : 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassFilter.type = 'lowpass';
    const cutoff = this.bossIntensity ? 780 : isFoundry ? 560 : isVoid ? 360 : 450;
    bassFilter.frequency.setValueAtTime(cutoff, now);
    bassFilter.frequency.exponentialRampToValueAtTime(125, now + 0.11);

    bassGain.gain.setValueAtTime(isFoundry ? 0.062 : 0.052, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.12);

    // Kick pattern (syncopated industrial in Foundry, 4-on-floor in Core, deep pulse in Void)
    const hitKick = isFoundry ? s % 4 === 0 || s % 16 === 10 : isVoid ? s % 8 === 0 || s % 8 === 5 : s % 4 === 0;
    if (hitKick) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(isFoundry ? 155 : 135, now);
      kick.frequency.exponentialRampToValueAtTime(34, now + 0.1);
      kGain.gain.setValueAtTime(isFoundry ? 0.13 : 0.11, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      kick.connect(kGain);
      kGain.connect(this.ctx.destination);
      kick.start(now);
      kick.stop(now + 0.12);
    }

    // Crisp hi-hat / snare accent
    if (s % 8 === 4 || (isFoundry && s % 8 === 6)) {
      const len = Math.floor(this.ctx.sampleRate * 0.06);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(isFoundry ? 1200 : 1700, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    }

    // Arpeggio lead
    const arpNotes = isFoundry
      ? [220.0, 261.63, 329.63, 293.66, 220.0, 246.94, 329.63, 392.0]
      : isVoid
      ? [261.63, 311.13, 392.0, 466.16, 392.0, 311.13, 293.66, 246.94]
      : [293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 329.63];

    if (this.bossIntensity || s % 2 === 0) {
      const note = arpNotes[s % arpNotes.length] * (this.bossIntensity && s % 4 === 0 ? 1.5 : 1);
      const lead = this.ctx.createOscillator();
      const lGain = this.ctx.createGain();
      lead.type = this.bossIntensity ? 'square' : isVoid ? 'sine' : 'triangle';
      lead.frequency.setValueAtTime(note, now);
      lGain.gain.setValueAtTime(this.bossIntensity ? 0.026 : 0.02, now);
      lGain.gain.exponentialRampToValueAtTime(0.001, now + (isVoid ? 0.16 : 0.1));
      lead.connect(lGain);
      lGain.connect(this.ctx.destination);
      lead.start(now);
      lead.stop(now + (isVoid ? 0.17 : 0.11));
    }
  }

  playShoot(heavy = false, multi = 1, style = 'pulse') {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastShotTime < 0.028) return;
    this.lastShotTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (style === 'rail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }

    osc.type = heavy || style === 'shotgun' ? 'sawtooth' : 'triangle';
    const baseFreq = style === 'shotgun' ? 190 : heavy ? 240 : style === 'smg' ? 680 : 520 + Math.random() * 90;
    const endFreq = style === 'shotgun' ? 48 : heavy ? 60 : 130;
    const dur = style === 'shotgun' ? 0.13 : heavy ? 0.11 : 0.065;

    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const vol = Math.min(0.14, 0.075 + multi * 0.009);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.01);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playHit(crit = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastHitTime < 0.024 && !crit) return;
    this.lastHitTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = crit ? 'square' : 'sine';
    osc.frequency.setValueAtTime(crit ? 980 : 320 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(crit ? 420 : 120, now + 0.05);

    gain.gain.setValueAtTime(crit ? 0.095 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playZap() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);

    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playExplosion(big = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const dur = big ? 0.42 : 0.16;

    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(big ? 1050 : 1400, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(big ? 0.25 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(big ? 130 : 170, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + dur * 0.85);
    subGain.gain.setValueAtTime(big ? 0.22 : 0.1, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + dur);
  }

  playBossRoar() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(58, now + 0.55);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  playLaser() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.22);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playDash() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPlayerHit() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(48, now + 0.25);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  playPickup(heal = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heal ? 520 : 660, now);
    osc.frequency.exponentialRampToValueAtTime(heal ? 1040 : 990, now + 0.09);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playSlotTick(progress = 0) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340 + progress * 260, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.028);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  playSlotWin(rarityId = 'common') {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const chords = {
      common: [320, 392],
      uncommon: [392, 493.88, 587.33],
      rare: [440, 554.37, 659.25, 880],
      epic: [392, 493.88, 587.33, 783.99, 987.77],
      legendary: [440, 554.37, 659.25, 880, 1108.73, 1318.51, 1760],
    };
    const notes = chords[rarityId] || chords.common;
    const type = rarityId === 'legendary' || rarityId === 'epic' ? 'sawtooth' : 'triangle';
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      const t = now + idx * (rarityId === 'legendary' ? 0.055 : 0.065);
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(rarityId === 'legendary' ? 0.1 : 0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playCrtPowerOn() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 0.16);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playCrtPowerOff() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.36);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playRankUp() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    [523.25, 783.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.05;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  playWaveClear(evolution = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const notes = evolution ? [440, 554.37, 659.25, 880, 1108.73] : [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = evolution ? 'sawtooth' : 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(evolution ? 0.09 : 0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  playWindup(kind = 'sniper') {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    if (kind === 'vent') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(195, now + 0.32);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    } else if (kind === 'blink') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(940, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    } else if (kind === 'mortar') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.22);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    } else {
      // Sniper / laser / charger subtle rising charge glint cue
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
      gain.gain.setValueAtTime(0.048, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    }
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playShatter() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const freqs = [520, 740, 390];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.025;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.11);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  playShrineActivate(cursed = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const notes = cursed ? [220, 207.65, 164.81, 311.13] : [330, 440, 659.25, 880];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = cursed ? 'sawtooth' : 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }
}

export const sound = new SoundEngine();
