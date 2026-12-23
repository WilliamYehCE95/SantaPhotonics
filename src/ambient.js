/**
 * Procedural Web Audio API Ambient Soundscape & Master Mute Controller
 * Zero external audio assets — instant load & 60 FPS friendly!
 *
 * Layers:
 *  1) Arctic Snow Wind: looped Pink Noise -> Bandpass + Lowpass + slow LFO,
 *     dynamically responds to Santa's sprint speed (Shift boost!) and muffles indoors.
 *  2) Cozy Workshop Interior: soft precision machine standby hum (58Hz/116Hz)
 *     + occasional gentle fireplace wood crackles.
 *  3) Subtle Winter Synth Pad: ultra-soft lo-fi / music-box warm winter chord cycle.
 */

const MUTE_KEY = 'santa_photonic_muted';

// Warm dreamy winter progression (Cmaj9 -> Fmaj7 -> Am9 -> G6/9)
const WINTER_CHORDS = [
  [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
  [174.61, 261.63, 329.63, 440.00, 523.25], // Fmaj7
  [220.00, 261.63, 329.63, 392.00, 493.88], // Am9
  [196.00, 293.66, 329.63, 392.00, 440.00], // G6/9
];

const BELL_NOTES = [1046.5, 1174.66, 1318.51, 1567.98, 987.77, 880.0];

export class AmbientSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.initialized = false;

    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      this.muted = false;
    }

    // Continuous layer nodes
    this.windBandpass = null;
    this.windLowpass = null;
    this.windGain = null;
    this.humGain = null;
    this.padBus = null;

    // Schedulers
    this.chordIndex = 0;
    this.chordTimer = 0.6;
    this.crackleTimer = 0.9;
    this.indoorBlend = 1.0; // 1 = indoors/menu, 0 = outdoors snow plains
  }

  isMuted() {
    return this.muted;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    try {
      localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {
      // Ignore storage errors
    }
    this._applyMasterGain();
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  /**
   * Called on first user gesture (click / keydown) to unlock AudioContext cleanly
   * per browser autoplay policies.
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getSfxOutput() {
    if (!this.ctx) this.unlock();
    return this.sfxGain || (this.ctx ? this.ctx.destination : null);
  }

  _applyMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.muted ? 0.0001 : 1.0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.045);
  }

  _createPinkNoiseBuffer(seconds = 4.0) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buffer = this.ctx.createBuffer(1, len, sr);
    const out = buffer.getChannelData(0);

    // Paul Kellet's warm pink-noise approximation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }

    // Smooth crossfade loop seam over last 0.15s so looping is 100% seamless
    const fade = Math.min(Math.floor(sr * 0.15), Math.floor(len * 0.1));
    for (let i = 0; i < fade; i++) {
      const t = i / fade;
      out[len - fade + i] = out[len - fade + i] * (1 - t) + out[i] * t;
    }
    return buffer;
  }

  _buildGraph() {
    if (this.initialized || !this.ctx) return;
    this.initialized = true;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Master bus (controls 1-click mute for BOTH ambient & SFX)
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.muted ? 0.0001 : 1.0, now);
    this.masterGain.connect(ctx.destination);

    // Separate SFX bus -> Master
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.setValueAtTime(1.0, now);
    this.sfxGain.connect(this.masterGain);

    // Ambient bus with gentle 1.2s fade-in on first unlock
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.0001, now);
    this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 1.2);
    this.ambientGain.connect(this.masterGain);

    // -------------------------------------------------------------------------
    // 1) ARCTIC SNOW WIND (Looped Pink Noise -> Bandpass + Lowpass + slow LFO)
    // -------------------------------------------------------------------------
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this._createPinkNoiseBuffer(4.0);
    noiseSrc.loop = true;

    this.windBandpass = ctx.createBiquadFilter();
    this.windBandpass.type = 'bandpass';
    this.windBandpass.frequency.setValueAtTime(280, now);
    this.windBandpass.Q.setValueAtTime(1.35, now);

    this.windLowpass = ctx.createBiquadFilter();
    this.windLowpass.type = 'lowpass';
    this.windLowpass.frequency.setValueAtTime(850, now);

    // Ultra-slow LFO (0.11 Hz) modulating wind pitch for natural alpine gusts
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(95, now);
    lfo.connect(lfoGain);
    lfoGain.connect(this.windBandpass.frequency);

    this.windGain = ctx.createGain();
    this.windGain.gain.setValueAtTime(0.02, now);

    noiseSrc.connect(this.windBandpass);
    this.windBandpass.connect(this.windLowpass);
    this.windLowpass.connect(this.windGain);
    this.windGain.connect(this.ambientGain);

    noiseSrc.start(now);
    lfo.start(now);

    // -------------------------------------------------------------------------
    // 2) COZY WORKSHOP STANDBY HUM (Precision Gantry Servo/Transformer Warmth)
    // -------------------------------------------------------------------------
    const humLow = ctx.createOscillator();
    humLow.type = 'sine';
    humLow.frequency.setValueAtTime(58, now);

    const humOct = ctx.createOscillator();
    humOct.type = 'triangle';
    humOct.frequency.setValueAtTime(116.5, now);

    const humOctGain = ctx.createGain();
    humOctGain.gain.setValueAtTime(0.28, now);

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(185, now);

    this.humGain = ctx.createGain();
    this.humGain.gain.setValueAtTime(0.024, now);

    humLow.connect(humFilter);
    humOct.connect(humOctGain);
    humOctGain.connect(humFilter);
    humFilter.connect(this.humGain);
    this.humGain.connect(this.ambientGain);

    humLow.start(now);
    humOct.start(now);

    // -------------------------------------------------------------------------
    // 3) SUBTLE WINTER LO-FI / MUSIC-BOX SYNTH PAD BUS
    // -------------------------------------------------------------------------
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(1550, now);

    this.padBus = ctx.createGain();
    this.padBus.gain.setValueAtTime(0.55, now);
    padFilter.connect(this.padBus);
    this.padBus.connect(this.ambientGain);
    this.padInput = padFilter;
  }

  _triggerWinterChord(isMenu = false) {
    if (!this.ctx || !this.padInput || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chord = WINTER_CHORDS[this.chordIndex % WINTER_CHORDS.length];
    this.chordIndex++;

    // Gentle overlapping pad swell (~5.4s duration)
    const padLevel = isMenu ? 0.014 : 0.019;
    for (let i = 0; i < chord.length; i++) {
      const freq = chord[i];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // Tiny detune shimmer for warm analog pad feel
      osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * (2.5 + i * 0.7), now);

      const peak = (i === 0 ? padLevel * 1.15 : padLevel * 0.58) / chord.length * 2.2;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 1.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 5.4);

      osc.connect(g);
      g.connect(this.padInput);
      osc.start(now);
      osc.stop(now + 5.5);
    }

    // Delicate crystalline music-box overtone ping (soft winter sparkle)
    const bellDelay = 0.9 + Math.random() * 1.2;
    const bellFreq = BELL_NOTES[(this.chordIndex + Math.floor(Math.random() * 2)) % BELL_NOTES.length];
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(bellFreq, now + bellDelay);

    bellGain.gain.setValueAtTime(0.0001, now + bellDelay);
    bellGain.gain.linearRampToValueAtTime(isMenu ? 0.008 : 0.011, now + bellDelay + 0.04);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + bellDelay + 2.3);

    bell.connect(bellGain);
    bellGain.connect(this.padInput);
    bell.start(now + bellDelay);
    bell.stop(now + bellDelay + 2.4);
  }

  _triggerFireplaceCrackle(strength = 1.0) {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const dur = 0.022 + Math.random() * 0.025;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900 + Math.random() * 2400, now);
    bp.Q.setValueAtTime(2.4, now);

    const g = ctx.createGain();
    const peak = (0.018 + Math.random() * 0.026) * strength;
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.ambientGain);
    src.start(now);
  }

  /**
   * Smooth per-frame audio environment modulation
   * @param {number} dt
   * @param {{ gameState: string, isInsideWorkshop: boolean, speedRatio: number, isSprinting: boolean, engravingActive: boolean }} state
   */
  update(dt, state) {
    if (!this.initialized || !this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const isMenu = state.gameState === 'MENU';
    const isIndoor =
      state.gameState === 'BRIEFING' ||
      state.gameState === 'WORKSHOP_TOUR' ||
      (state.gameState === 'PLAYING' && state.isInsideWorkshop);

    // Smoothly crossfade indoor <-> outdoor soundscape
    const targetIndoor = isIndoor || isMenu ? 1.0 : 0.0;
    this.indoorBlend += (targetIndoor - this.indoorBlend) * Math.min(1, dt * 2.8);
    const ind = this.indoorBlend;
    const out = 1.0 - ind;

    // 1) Dynamic Arctic Wind (boosts cleanly with Shift Musou Sprint outdoors; muffles indoors!)
    const spd = Math.max(0, Math.min(1, state.speedRatio || 0));
    const sprintBoost = state.isSprinting ? 1.0 : 0.0;

    const outdoorFreq = 310 + spd * 240 + sprintBoost * 240; // 310 Hz idle -> ~790 Hz Shift boost
    const indoorFreq = 165;
    const windFreq = indoorFreq * ind + outdoorFreq * out;

    const outdoorLp = 920 + spd * 450 + sprintBoost * 580;
    const windLp = 340 * ind + outdoorLp * out;

    const outdoorVol = 0.068 + spd * 0.042 + sprintBoost * 0.062;
    const indoorVol = isMenu ? 0.012 : 0.016;
    const windVol = indoorVol * ind + outdoorVol * out;

    this.windBandpass.frequency.setTargetAtTime(windFreq, now, 0.14);
    this.windLowpass.frequency.setTargetAtTime(windLp, now, 0.14);
    this.windGain.gain.setTargetAtTime(windVol, now, 0.14);

    // 2) Workshop Precision Machine Standby Hum (gentle indoors; silent outdoors or on 2D menu)
    const targetHum = isIndoor && !isMenu ? (state.engravingActive ? 0.036 : 0.024) : 0.0001;
    this.humGain.gain.setTargetAtTime(targetHum, now, 0.2);

    // 3) Fireplace Wood Crackles (only while inside the cozy Workshop)
    if (isIndoor && !isMenu && !state.engravingActive) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this._triggerFireplaceCrackle(ind);
        // Occasional double-crackle pop for natural burning log feel
        if (Math.random() < 0.35) {
          setTimeout(() => this._triggerFireplaceCrackle(ind * 0.75), 65 + Math.random() * 90);
        }
        this.crackleTimer = 0.45 + Math.random() * 1.9;
      }
    }

    // 4) Subtle Winter Synth Pad progression (~every 4.6s)
    this.chordTimer -= dt;
    if (this.chordTimer <= 0) {
      this._triggerWinterChord(isMenu);
      this.chordTimer = 4.65;
    }
  }
}
