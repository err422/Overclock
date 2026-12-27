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

  startMusic() {
    this.init();
    if (!this.musicEnabled || this.musicTimer) return;
    const stepMs = 125; // 120 BPM 16th notes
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

    // Driving dark synthwave bassline (D minor / F / C / G progression)
    const roots = [73.42, 73.42, 87.31, 65.41]; // D2, D2, F2, C2
    const bar = Math.floor(s / 8);
    const root = roots[bar];
    const octave = s % 2 === 1 ? 2 : 1;
    const bassFreq = root * octave;

    const bassOsc = this.ctx.createOscillator();
    const bassFilter = this.ctx.createBiquadFilter();
    const bassGain = this.ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(this.bossIntensity ? 720 : 440, now);
    bassFilter.frequency.exponentialRampToValueAtTime(140, now + 0.11);

    bassGain.gain.setValueAtTime(0.055, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.12);

    // Kick on 4-on-the-floor beats
    if (s % 4 === 0) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(135, now);
      kick.frequency.exponentialRampToValueAtTime(38, now + 0.1);
      kGain.gain.setValueAtTime(0.11, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      kick.connect(kGain);
      kGain.connect(this.ctx.destination);
      kick.start(now);
      kick.stop(now + 0.12);
    }

    // Crisp hi-hat / snare accent
    if (s % 8 === 4) {
      const len = Math.floor(this.ctx.sampleRate * 0.06);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1600, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    }

    // Arpeggio lead (more intense during boss fights)
    const arpNotes = [293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 329.63];
    if (this.bossIntensity || s % 2 === 0) {
      const note = arpNotes[s % arpNotes.length] * (this.bossIntensity && s % 4 === 0 ? 1.5 : 1);
      const lead = this.ctx.createOscillator();
      const lGain = this.ctx.createGain();
      lead.type = this.bossIntensity ? 'square' : 'triangle';
      lead.frequency.setValueAtTime(note, now);
      lGain.gain.setValueAtTime(this.bossIntensity ? 0.026 : 0.02, now);
      lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      lead.connect(lGain);
      lGain.connect(this.ctx.destination);
      lead.start(now);
      lead.stop(now + 0.11);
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
}

export const sound = new SoundEngine();
