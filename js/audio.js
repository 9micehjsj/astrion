export const Sound = {
  ctx: null, musicVol: 0.5, sfxVol: 0.7, muted: false,
  currentTrack: "none", stepIndex: 0, timer: null, onSettingsChange: null,

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (error) { console.warn("Web Audio unavailable:", error); }
    return this.ctx;
  },

  setVolumes(mus, sfx) {
    const clamp = value => Math.max(0, Math.min(100, Number(value) || 0));
    if (mus !== null && mus !== undefined) {
      const value = clamp(mus);
      this.musicVol = value / 100;
      const el = document.getElementById("vol-mus-lbl");
      if (el) el.textContent = value + "%";
    }
    if (sfx !== null && sfx !== undefined) {
      const value = clamp(sfx);
      this.sfxVol = value / 100;
      const el = document.getElementById("vol-sfx-lbl");
      if (el) el.textContent = value + "%";
    }
    this.onSettingsChange?.();
  },

  toggleMuteUI() {
    this.init();
    this.muted = !this.muted;
    const btn = document.getElementById("hud-mute-btn");
    if (btn) btn.textContent = "Звук: " + (this.muted ? "ВЫКЛ" : "ВКЛ");
    document.activeElement?.blur?.();
    this.onSettingsChange?.();
  },

  tone(freq, dur, type = "square", vol = 0.2, slide = null, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const d = Math.max(0.01, Number(dur) || 0.01);
    const now = this.ctx.currentTime + Math.max(0, Number(delay) || 0);
    try {
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(1, Number(freq) || 1), now);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slide), now + d);
      gain.gain.setValueAtTime(Math.max(0.001, Number(vol) || 0), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + d);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + d + 0.02);
    } catch (error) { console.warn("Tone playback failed:", error); }
  },

  noise(dur, vol = 0.15, highpass = 400) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const d = Math.max(0.01, Number(dur) || 0.01);
    try {
      const sr = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, Math.max(1, Math.floor(sr * d)), sr);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      src.buffer = buffer; filter.type = "highpass";
      filter.frequency.value = Math.max(20, Number(highpass) || 400);
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(Math.max(0.001, Number(vol) || 0), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + d);
      src.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination);
      src.start(now);
    } catch (error) { console.warn("Noise playback failed:", error); }
  },

  playSFX(name) {
    this.init();
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
    const v = this.sfxVol * (this.muted ? 0 : 1);
    if (v <= 0.001) return;
    switch (name) {
      case "click": this.tone(540, 0.06, "triangle", 0.18 * v, 720); break;
      case "door": this.tone(330, 0.1, "triangle", 0.16 * v); this.tone(440, 0.14, "triangle", 0.16 * v, null, 0.08); break;
      case "sleep": this.tone(392, 0.22, "sine", 0.16 * v); this.tone(493.88, 0.22, "sine", 0.16 * v, null, 0.18); this.tone(587.33, 0.35, "sine", 0.16 * v, null, 0.36); break;
      case "skill": [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, "square", 0.13 * v, null, i * 0.07)); break;
      case "hit_light": this.noise(0.07, 0.24 * v, 700); this.tone(190, 0.08, "sawtooth", 0.22 * v, 65); break;
      case "hit_heavy": this.noise(0.14, 0.32 * v, 300); this.tone(135, 0.16, "sawtooth", 0.3 * v, 42); break;
      case "block": this.tone(680, 0.08, "square", 0.18 * v, 420); this.noise(0.05, 0.12 * v, 1500); break;
      case "parry": this.tone(880, 0.12, "square", 0.24 * v); this.tone(1320, 0.24, "triangle", 0.25 * v, null, 0.05); break;
      case "dodge": this.noise(0.11, 0.15 * v, 1200); this.tone(260, 0.10, "triangle", 0.12 * v, 520); break;
      case "stand": this.tone(220, 0.24, "sawtooth", 0.18 * v, 580); this.tone(330, 0.26, "triangle", 0.16 * v, 740, 0.06); break;
      case "ult": this.tone(220, 0.15, "sawtooth", 0.25 * v, 880); this.tone(440, 0.35, "square", 0.22 * v, 110, 0.14); break;
      case "win": [440, 554.4, 659.3, 880].forEach((f, i) => this.tone(f, 0.18, "square", 0.15 * v, null, i * 0.11)); break;
      case "lose": [330, 293.7, 261.6, 196].forEach((f, i) => this.tone(f, 0.22, "sawtooth", 0.14 * v, null, i * 0.15)); break;
    }
  },

  playMusic(track) {
    if (this.currentTrack === track && this.timer) return;
    this.stopMusic();
    this.currentTrack = track;
    if (track === "none") return;
    const tracks = {
      lobby: { tempo: 260, wave: "triangle", lead: [329.6,0,392,440,392,0,293.7,329.6,261.6,0,329.6,392,329.6,293.7,246.9,0], bass: [130.8,130.8,164.8,164.8,146.8,146.8,123.5,123.5] },
      story: { tempo: 220, wave: "triangle", lead: [293.7,349.2,440,0,415.3,392,349.2,329.6,293.7,0,261.6,293.7,329.6,293.7,220,0], bass: [110,0,110,130.8,146.8,0,130.8,110] },
      battle: { tempo: 145, wave: "sawtooth", lead: [220,220,261.6,293.7,329.6,0,293.7,261.6,220,261.6,329.6,392,440,392,329.6,293.7], bass: [110,110,110,110,98,98,130.8,146.8] },
      boss: { tempo: 125, wave: "sawtooth", lead: [246.9,293.7,369.9,440,493.9,440,369.9,329.6,246.9,369.9,493.9,587.3,554.4,493.9,440,369.9], bass: [123.5,123.5,92.5,92.5,110,110,146.8,138.6] }
    };
    const cfg = tracks[track];
    if (!cfg) { this.currentTrack = "none"; return; }
    this.init();
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
    this.stepIndex = 0;
    this.timer = setInterval(() => {
      if (this.muted || !this.ctx || this.musicVol <= 0.01 || this.ctx.state !== "running") return;
      const i = this.stepIndex++, lead = cfg.lead[i % cfg.lead.length], bass = cfg.bass[i % cfg.bass.length];
      const mv = this.musicVol;
      if (lead > 0) this.tone(lead, cfg.tempo / 1000 * 0.85, cfg.wave, 0.055 * mv);
      if (bass > 0 && i % 2 === 0) this.tone(bass, cfg.tempo / 1000 * 1.4, "triangle", 0.065 * mv);
      if ((track === "battle" || track === "boss") && i % 2 === 1) this.noise(0.035, 0.035 * mv, 2400);
    }, cfg.tempo);
  },

  stopMusic() {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null; this.currentTrack = "none"; this.stepIndex = 0;
  },

  destroy() {
    this.stopMusic();
    if (this.ctx && this.ctx.state !== "closed") this.ctx.close().catch(() => {});
    this.ctx = null;
  }
};
